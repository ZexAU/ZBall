// slide2.js (CB1 check): as slide.js, but prints the defender's whole speed |v|, its speed cap (def.cap), stance and the
// L2 stance-frame flag every 0.05 s, because in L2 the stick circles the handler (so a fixed sideways line under-reads).
// usage: node slide2.js [gameDir]
const G = process.argv[2] || 'C:/Games/Claude/ZBallSwarm2/work/CB1/game';
const { Sim, NEUTRAL } = require(G + '/sim/sim.js');
async function one(l2, perim, model, mag) {
  const s = await Sim.create({ seed: 1, settings: { defOn: true, foulsOn: false } });
  s.run(`window.__demo.defSetOn(true,true); P.moveModel='${model}'; P.rulesMode='half'; P.gameMinutes=4; P.defPerim=${perim}; rulesStart();`);
  let dpad = NEUTRAL;
  s.setController('home', { input: () => NEUTRAL });
  s.setController('away', { defends: true, input: (sim, role) => role === 'defence' ? dpad : NEUTRAL });
  dpad = { ...NEUTRAL, protect: l2 };
  s.step(120 * 4);
  const st0 = s.state(), you = st0.you, d0 = st0.def;
  const lx = you.x - d0.x, lz = you.z - d0.z, L = Math.hypot(lx, lz), px = -lz / L, pz = lx / L, sk = s.stick(px, pz);
  dpad = { ...NEUTRAL, x: sk.x * mag, y: sk.y * mag, protect: l2 };
  const t0 = s.time, rows = []; let vmax = 0, path = 0, last = d0, t1 = null;
  for (let i = 0; i < 120 * 1.5; i++) {
    s.step(1);
    const d = s.state().def, k = JSON.parse(s.run('JSON.stringify([Math.hypot(def.vx,def.vz),def.cap,def.stance,!!def.stanceOn,def.mvPh||""])')), t = s.time - t0;
    path += Math.hypot(d.x - last.x, d.z - last.z); last = d; vmax = Math.max(vmax, k[0]); if (t1 === null && path >= 1) t1 = t;
    if (i % 6 === 5) rows.push(`${t.toFixed(2)} v${k[0].toFixed(2)} cap${(+k[1]).toFixed(2)} ${k[2]}${k[3] ? '/L2' : ''}${k[4] ? '/' + k[4] : ''}`);
  }
  return `${model} L2=${l2} perim=${perim} stick=${mag} startDist=${L.toFixed(2)} vmax=${vmax.toFixed(2)} t(1 m of path)=${t1 && t1.toFixed(3)}\n  ` + rows.join(' | ');
}
(async () => { for (const [l2, perim, mag] of [[true, 50, 1], [true, 50, 0.6], [false, 50, 0.6], [true, 99, 1], [true, 0, 1]]) console.log(await one(l2, perim, 'real', mag)); })();
